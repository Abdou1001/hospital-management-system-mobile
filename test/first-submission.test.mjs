// node --test test/first-submission.test.mjs (Node 24+)
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {registerHooks} from "node:module";
import test from "node:test";

// Only the two native bridges are replaced. Both API functions use real Axios.
const nativeStubs = new Map([
    ["@react-native-async-storage/async-storage", "export default {async getItem() { return null; }}"],
    ["@react-native-community/netinfo", `
        export default {
            addEventListener(fn) { this.publish = fn; return () => {}; },
            async refresh() { this.publish(this.current); },
        };
    `],
]);
registerHooks({
    resolve(specifier, context, resolve) {
        if (nativeStubs.has(specifier)) {
            const source = encodeURIComponent(nativeStubs.get(specifier));
            return {url: "data:text/javascript," + source, shortCircuit: true};
        }
        if (specifier.startsWith("@/")) {
            return resolve(new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href, context);
        }
        return resolve(specifier, context);
    },
});
const {default: net} = await import("@react-native-community/netinfo");
const {initNetworkMonitoring} = await import("../store/network.store.ts");
const {default: api} = await import("../lib/axios.ts");
const {register} = await import("../api/auth.api.ts");
const {createAppointment} = await import("../api/appointments.api.ts");
initNetworkMonitoring();

const online = {isConnected: true, isInternetReachable: true};
const offline = {isConnected: false, isInternetReachable: false};
const submitAccount = () => register({full_name: "test"});
const submitBooking = () => createAppointment({
    patient_name: "test", patient_phone: "700000000", patient_gender: "ذكر",
    patient_age: 30, appointment_date: "2026-12-24", schedule_id: 1,
});

let now = Date.now();
async function localServer(t, handle) {
    const requests = [];
    const server = createServer((req, res) => {
        requests.push(req.method + " " + req.url);
        req.resume();
        handle(req, res, requests.length);
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => server.close());
    api.defaults.baseURL = "http://127.0.0.1:" + server.address().port + "/api";
    api.defaults.proxy = false;
    net.current = online;
    net.publish(online);
    now += 6000;
    t.mock.timers.enable({apis: ["Date"], now});
    return requests;
}

function respond(res, status = 201) {
    res.writeHead(status, {"Content-Type": "application/json"});
    res.end(JSON.stringify({status: status >= 400 ? "fail" : "success"}));
}

for (const [path, submit] of [["/auth/register", submitAccount], ["/appointments", submitBooking]]) {
    test(path + " survives a dropped first connection with one POST", async (t) => {
        const requests = await localServer(t, (req, res, n) => {
            if (n === 1) return req.socket.destroy();
            respond(res, req.method === "GET" ? 200 : 201);
        });
        net.publish(offline); // stale state on resume, native network already online
        assert.equal((await submit()).status, "success");
        assert.deepEqual(requests, ["GET /health", "GET /health", "POST /api" + path]);
    });

    test(path + " never replays a write when the response is lost", async (t) => {
        const requests = await localServer(t, (req, res) => {
            if (req.method === "POST") return req.socket.destroy();
            respond(res, 200);
        });
        await assert.rejects(submit(), {code: "ECONNRESET"});
        assert.deepEqual(requests, ["GET /health", "POST /api" + path]);
    });
}

test("recent connections skip the probe and validation errors are not retried", async (t) => {
    const requests = await localServer(t, (req, res) => respond(res, req.method === "GET" ? 200 : 400));
    await api.get("/doctors");
    await assert.rejects(submitBooking(), {status: 400});
    assert.deepEqual(requests, ["GET /api/doctors", "POST /api/appointments"]);
});

test("confirmed offline submissions never reach the network", async (t) => {
    const requests = await localServer(t, (_, res) => respond(res));
    net.current = offline;
    net.publish(offline);
    await assert.rejects(submitAccount(), {isOfflineBlocked: true});
    await assert.rejects(submitBooking(), {isOfflineBlocked: true});
    assert.deepEqual(requests, []);
});
