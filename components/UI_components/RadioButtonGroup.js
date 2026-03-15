import React, {useEffect, useState} from "react";
import {StyleSheet, Text, TouchableOpacity, View} from "react-native";

export default function RadioButtonGroup({
    data = [],
    selectedBtn,
    activeColor = '#4e54c8',
    circleSize = 10,
    initial = 1,
}) {
    const initialIndex = Math.max(0, (initial || 1) - 1);
    const [selectedIndex, setSelectedIndex] = useState(initialIndex);

    useEffect(() => {
        setSelectedIndex(initialIndex);
    }, [initialIndex]);

    return (
        <View>
            {data.map((item, index) => {
                const isActive = selectedIndex === index;

                return (
                    <TouchableOpacity
                        key={`${item.label}-${index}`}
                        onPress={() => {
                            setSelectedIndex(index);
                            if (selectedBtn) {
                                selectedBtn(item);
                            }
                        }}
                        style={styles.option}
                    >
                        <View
                            style={[
                                styles.outerCircle,
                                {
                                    borderColor: isActive ? activeColor : '#cbd5e1',
                                    width: circleSize * 2,
                                    height: circleSize * 2,
                                    borderRadius: circleSize,
                                },
                            ]}
                        >
                            {isActive ? (
                                <View
                                    style={{
                                        width: circleSize,
                                        height: circleSize,
                                        borderRadius: circleSize / 2,
                                        backgroundColor: activeColor,
                                    }}
                                />
                            ) : null}
                        </View>
                        <Text style={styles.label}>{item.label}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 4,
    },
    outerCircle: {
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        marginRight: 12,
        backgroundColor: '#fff',
    },
    label: {
        fontSize: 15,
        color: '#111827',
    },
});
