import React from 'react';
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import dbObject from '../components/database/db';
import languageMapping from '../components/UI_components/languageMapping';
import {setCurrentLanguage, setFirstUseData} from '../redux/actions/personalsActions';

const languages = languageMapping.reduce((items, pair) => {
    items.push(pair.column1, pair.column2);
    return items;
}, []);

function MainScreen(props) {
    const currentLanguage = props.personals.currentLan || 'english';

    const selectLanguage = async (languageKey) => {
        await dbObject.setLanguage(languageKey);
        props.setCurrentLanguage(languageKey);
    };

    const startUsingApp = async () => {
        await dbObject.firstUseDone();
        props.setFirstUseData({firstuse: 0});
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.card}>
                <Image
                    source={require('../assets/images/logo.jpg')}
                    style={styles.logo}
                />

                <Text style={styles.title}>Lekha Jhokha</Text>
                <Text style={styles.subtitle}>
                    Manage your business records in a browser-friendly version of the app.
                </Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Choose your language</Text>
                    <View style={styles.languageGrid}>
                        {languages.map((language) => {
                            const selected = currentLanguage === language.lanKey;

                            return (
                                <Pressable
                                    key={language.lanKey}
                                    onPress={() => selectLanguage(language.lanKey)}
                                    style={[styles.languageCard, selected && styles.languageCardSelected]}
                                >
                                    <Text style={[styles.languageInitial, selected && styles.languageInitialSelected]}>
                                        {language.lanInitial}
                                    </Text>
                                    <Text style={[styles.languageName, selected && styles.languageNameSelected]}>
                                        {language.lanName}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.infoBlock}>
                    <Text style={styles.infoTitle}>What works on web now</Text>
                    <Text style={styles.infoText}>Responsive onboarding</Text>
                    <Text style={styles.infoText}>Book creation and switching</Text>
                    <Text style={styles.infoText}>Home and settings navigation</Text>
                </View>

                <Pressable onPress={startUsingApp} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonText}>Start Using Lekha Jhokha</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#eef2ff',
    },
    card: {
        width: '100%',
        maxWidth: 980,
        padding: 24,
        borderRadius: 24,
        backgroundColor: '#ffffff',
        shadowColor: '#0f172a',
        shadowOffset: {width: 0, height: 10},
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 4,
    },
    logo: {
        width: 88,
        height: 88,
        borderRadius: 20,
        alignSelf: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 30,
        fontWeight: '700',
        textAlign: 'center',
        color: '#1e293b',
    },
    subtitle: {
        marginTop: 8,
        fontSize: 16,
        textAlign: 'center',
        color: '#475569',
    },
    section: {
        marginTop: 28,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 12,
    },
    languageGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    languageCard: {
        width: '48.5%',
        minHeight: 72,
        marginBottom: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#f8fafc',
        paddingHorizontal: 14,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
    },
    languageCardSelected: {
        borderColor: '#4e54c8',
        backgroundColor: '#eef2ff',
    },
    languageInitial: {
        width: 38,
        height: 38,
        borderRadius: 19,
        textAlign: 'center',
        textAlignVertical: 'center',
        lineHeight: 38,
        backgroundColor: '#dbeafe',
        color: '#1d4ed8',
        fontWeight: '700',
        marginRight: 12,
    },
    languageInitialSelected: {
        backgroundColor: '#4e54c8',
        color: '#ffffff',
    },
    languageName: {
        flex: 1,
        fontSize: 15,
        color: '#1e293b',
    },
    languageNameSelected: {
        color: '#312e81',
        fontWeight: '600',
    },
    infoBlock: {
        marginTop: 12,
        padding: 18,
        borderRadius: 18,
        backgroundColor: '#f8fafc',
    },
    infoTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#1e293b',
        marginBottom: 8,
    },
    infoText: {
        color: '#475569',
        marginBottom: 4,
    },
    primaryButton: {
        marginTop: 24,
        height: 52,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4e54c8',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: '700',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setFirstUseData,
    setCurrentLanguage,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(MainScreen);
