import React, {useMemo, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import Header from '../navigation/shared/header';
import dbObject from '../components/database/db';
import auth from '../utils/firebaseAuth';
import languageMapping from '../components/UI_components/languageMapping';
import {
    setCurrentBookData,
    setCurrentBookId,
    setCurrentCurrency,
    setCurrentLanguage,
    setIsLoggedIn,
} from '../redux/actions/personalsActions';
import {setAllActiveBooks, setExistingCustomers} from '../redux/actions/booksDataActions';

const languages = languageMapping.reduce((items, pair) => {
    items.push(pair.column1, pair.column2);
    return items;
}, []);

function More(props) {
    const [status, setStatus] = useState('');
    const currentLanguage = props.personals.currentLan || 'english';
    const currentCurrency = props.personals.currentCurrency || 'INR';
    const currentBook = props.personals.currentBookData || {};

    const menuItems = useMemo(() => ([
        {label: 'Business Card', route: 'BusinessCard'},
        {label: 'Cash Ledger', route: 'CashLedgerScreen'},
        {label: 'Due & Payable', route: 'DuePayableScreen'},
        {label: 'Profit / Loss', route: 'profitLoss', params: props.personals},
        {label: 'All Records', route: 'ViewReportScreen', params: {all: 1}},
        {label: 'Bin', route: 'Bin'},
        {label: 'Lekha Jhokha Web', route: 'webQrScanScreen'},
    ]), [props.personals]);

    const updateLanguage = async (languageKey) => {
        await dbObject.setLanguage(languageKey);
        props.setCurrentLanguage(languageKey);
        setStatus('Language updated.');
    };

    const updateCurrency = async (currencyKey) => {
        await dbObject.setCurrency(currencyKey);
        props.setCurrentCurrency(currencyKey);
        setStatus('Currency updated.');
    };

    const signOut = async () => {
        await auth().signOut();
        props.setIsLoggedIn(false);
    };

    const moveCurrentBookToTrash = async () => {
        const bookId = props.personals.currentBookId;
        if (!bookId) {
            setStatus('No active book selected.');
            return;
        }

        await dbObject.addBooktoTrash(bookId);
        const books = await dbObject.getAllActiveBooks();
        props.setAllActiveBooks(books._array);

        if (books._array.length > 0) {
            const nextBook = books._array[0];
            const existingCustomers = await dbObject.getExistingContacts(nextBook.id);
            props.setCurrentBookId(nextBook.id);
            props.setCurrentBookData(nextBook);
            props.setExistingCustomers(existingCustomers);
            await dbObject.setCurrentBook(nextBook.id);
            props.navigation.navigate('Root');
            setStatus('Current book moved to trash.');
            return;
        }

        props.navigation.navigate('WelcomeScreen');
        setStatus('Current book moved to trash.');
    };

    return (
        <View style={styles.page}>
            <Header navigation={props.navigation} />

            <ScrollView contentContainerStyle={styles.content}>
                <Pressable onPress={() => props.navigation.navigate('ProfileEditScreen')} style={styles.profileCard}>
                    <View style={styles.profileAvatar}>
                        <Text style={styles.profileAvatarText}>
                            {(currentBook.name || 'L').substring(0, 1).toUpperCase()}
                        </Text>
                    </View>
                    <View style={styles.profileBody}>
                        <Text style={styles.profileTitle}>{currentBook.name || 'Your business'}</Text>
                        <Text style={styles.profileSubtitle}>Open profile and business details</Text>
                    </View>
                    <Text style={styles.profileAction}>Edit</Text>
                </Pressable>

                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Tools</Text>
                    <View style={styles.menuGrid}>
                        {menuItems.map((item) => (
                            <Pressable
                                key={item.label}
                                onPress={() => props.navigation.navigate(item.route, item.params)}
                                style={styles.menuCard}
                            >
                                <Text style={styles.menuLabel}>{item.label}</Text>
                                <Text style={styles.menuHint}>Open</Text>
                            </Pressable>
                        ))}
                    </View>
                </View>

                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Language</Text>
                    <View style={styles.choiceGrid}>
                        {languages.map((language) => {
                            const selected = language.lanKey === currentLanguage;

                            return (
                                <Pressable
                                    key={language.lanKey}
                                    onPress={() => updateLanguage(language.lanKey)}
                                    style={[styles.choiceCard, selected && styles.choiceCardSelected]}
                                >
                                    <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>
                                        {language.lanName}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Currency</Text>
                    <View style={styles.currencyRow}>
                        {['INR', 'USD'].map((currency) => {
                            const selected = currency === currentCurrency;

                            return (
                                <Pressable
                                    key={currency}
                                    onPress={() => updateCurrency(currency)}
                                    style={[styles.currencyButton, selected && styles.currencyButtonSelected]}
                                >
                                    <Text style={[styles.currencyButtonText, selected && styles.currencyButtonTextSelected]}>
                                        {currency}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.panel}>
                    <Text style={styles.panelTitle}>Book actions</Text>
                    <View style={styles.actionRow}>
                        <Pressable onPress={() => props.navigation.navigate('WelcomeScreen')} style={styles.primaryButton}>
                            <Text style={styles.primaryButtonText}>Create New Book</Text>
                        </Pressable>
                        <Pressable onPress={moveCurrentBookToTrash} style={styles.warningButton}>
                            <Text style={styles.warningButtonText}>Trash Current Book</Text>
                        </Pressable>
                    </View>
                    <View style={styles.actionRow}>
                        <Pressable onPress={signOut} style={styles.secondaryButton}>
                            <Text style={styles.secondaryButtonText}>Sign Out</Text>
                        </Pressable>
                    </View>
                    {status ? <Text style={styles.status}>{status}</Text> : null}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        padding: 18,
        paddingBottom: 32,
    },
    profileCard: {
        borderRadius: 22,
        backgroundColor: '#ffffff',
        padding: 18,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileAvatar: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: '#4e54c8',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    profileAvatarText: {
        color: '#ffffff',
        fontSize: 22,
        fontWeight: '700',
    },
    profileBody: {
        flex: 1,
    },
    profileTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
    },
    profileSubtitle: {
        marginTop: 4,
        color: '#64748b',
    },
    profileAction: {
        color: '#312e81',
        fontWeight: '700',
    },
    panel: {
        borderRadius: 22,
        backgroundColor: '#ffffff',
        padding: 18,
        marginBottom: 16,
    },
    panelTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 14,
    },
    menuGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    menuCard: {
        width: '48.5%',
        borderRadius: 18,
        padding: 16,
        marginBottom: 12,
        backgroundColor: '#eef2ff',
        borderWidth: 1,
        borderColor: '#c7d2fe',
    },
    menuLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: '#312e81',
    },
    menuHint: {
        marginTop: 8,
        color: '#64748b',
    },
    choiceGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    choiceCard: {
        width: '48.5%',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        backgroundColor: '#f8fafc',
    },
    choiceCardSelected: {
        borderColor: '#4e54c8',
        backgroundColor: '#eef2ff',
    },
    choiceText: {
        color: '#334155',
        fontWeight: '600',
    },
    choiceTextSelected: {
        color: '#312e81',
    },
    currencyRow: {
        flexDirection: 'row',
    },
    currencyButton: {
        marginRight: 10,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#e2e8f0',
    },
    currencyButtonSelected: {
        backgroundColor: '#312e81',
    },
    currencyButtonText: {
        color: '#334155',
        fontWeight: '700',
    },
    currencyButtonTextSelected: {
        color: '#ffffff',
    },
    actionRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    primaryButton: {
        width: '48.5%',
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4e54c8',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    warningButton: {
        width: '48.5%',
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fef3c7',
    },
    warningButtonText: {
        color: '#92400e',
        fontWeight: '700',
    },
    secondaryButton: {
        width: '48.5%',
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e2e8f0',
    },
    secondaryButtonText: {
        color: '#334155',
        fontWeight: '700',
    },
    status: {
        marginTop: 8,
        color: '#166534',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setIsLoggedIn,
    setCurrentLanguage,
    setCurrentCurrency,
    setAllActiveBooks,
    setCurrentBookId,
    setCurrentBookData,
    setExistingCustomers,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(More);
