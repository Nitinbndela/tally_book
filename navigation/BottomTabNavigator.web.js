import React, {useLayoutEffect, useState} from "react";
import {Image, StyleSheet, Text, TouchableOpacity, View} from "react-native";
import HomeScreen from "../screens/HomeScreen";
import More from "../screens/More";
import Header from "./shared/header";
import * as lang from "../translations/lang.json";
import globalStore from "../redux/globalStore";
import Colors from "../constants/Colors";

const INITIAL_ROUTE_NAME = 'HomeContainer';

const tabs = [
    {
        key: 'HomeContainer',
        labelKey: 'home',
        activeIcon: require('../assets/icons/home.png'),
        inactiveIcon: require('../assets/icons/homegrey.png'),
        component: HomeScreen,
    },
    {
        key: 'More',
        labelKey: 'more',
        activeIcon: require('../assets/icons/more.png'),
        inactiveIcon: require('../assets/icons/moregrey.png'),
        component: More,
    },
];

export default function BottomTabNavigator({navigation, route}) {
    const [activeTab, setActiveTab] = useState(INITIAL_ROUTE_NAME);
    const lan = globalStore.getState().personals.currentLan;
    const currentTab = tabs.find((tab) => tab.key === activeTab) || tabs[0];
    const CurrentScreen = currentTab.component;

    useLayoutEffect(() => {
        navigation.setOptions({headerTitle: () => <Header navigation={navigation} />});
    }, [navigation, activeTab]);

    return (
        <View style={styles.container}>
            <View style={styles.screen}>
                <CurrentScreen navigation={navigation} route={route} />
            </View>

            <View style={styles.tabBar}>
                {tabs.map((tab) => {
                    const focused = tab.key === activeTab;

                    return (
                        <TouchableOpacity
                            key={tab.key}
                            onPress={() => setActiveTab(tab.key)}
                            style={styles.tabButton}
                        >
                            <Image
                                style={styles.icon}
                                source={focused ? tab.activeIcon : tab.inactiveIcon}
                            />
                            <Text style={[styles.label, focused && styles.activeLabel]}>
                                {lang[lan][tab.labelKey]}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    screen: {
        flex: 1,
    },
    tabBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        backgroundColor: '#fff',
    },
    tabButton: {
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 96,
    },
    icon: {
        width: 18,
        height: 18,
        marginBottom: 4,
    },
    label: {
        color: '#6b7280',
        fontSize: 12,
    },
    activeLabel: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
});
