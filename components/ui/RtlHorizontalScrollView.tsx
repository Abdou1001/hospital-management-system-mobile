import React, {useCallback, useRef} from "react";
import {ScrollView, ScrollViewProps} from "react-native";

type RtlHorizontalScrollViewProps = Omit<ScrollViewProps, "horizontal">;

/**
 * Horizontal scrolling for RTL content.
 *
 * `row-reverse` places the first logical item on the right, while the
 * initial native horizontal offset is still the left edge. Scroll to the
 * native end after measuring the content so the first item is visible.
 */
export default function RtlHorizontalScrollView({
    contentContainerStyle,
    onContentSizeChange,
    ...props
}: RtlHorizontalScrollViewProps) {
    const scrollRef = useRef<ScrollView>(null);

    const handleContentSizeChange = useCallback(
        (contentWidth: number, contentHeight: number) => {
            scrollRef.current?.scrollToEnd({animated: false});
            onContentSizeChange?.(contentWidth, contentHeight);
        },
        [onContentSizeChange],
    );

    return (
        <ScrollView
            {...props}
            ref={scrollRef}
            horizontal
            contentContainerStyle={[
                contentContainerStyle,
                {flexGrow: 1, flexDirection: "row-reverse"},
            ]}
            onContentSizeChange={handleContentSizeChange}
        />
    );
}
