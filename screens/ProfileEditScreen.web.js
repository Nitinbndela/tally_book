import React, {useEffect, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import dbObject from '../components/database/db';
import {setCurrentBookData, setUser} from '../redux/actions/personalsActions';
import {setAllActiveBooks} from '../redux/actions/booksDataActions';

function ProfileEditScreen(props) {
    const [fullName, setFullName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [tagline, setTagline] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        const loadData = async () => {
            const userData = await dbObject.getUserData();
            setFullName(userData.fullname || '');
            setPhoneNumber(userData.phone_no || '');
            setEmail(userData.email || '');
            setAddress(userData.shopaddress || '');
            setTagline(userData.tagline || '');
            setBusinessName(props.personals.currentBookData?.name || '');
        };

        loadData();
    }, [props.personals.currentBookData]);

    const handleSave = async () => {
        const trimmedBusinessName = businessName.trim();
        if (!trimmedBusinessName) {
            setStatus('Business name is required.');
            return;
        }

        await dbObject.setFullName(fullName.trim());
        await dbObject.setPhoneNo(phoneNumber.trim());
        await dbObject.setEmail(email.trim());
        await dbObject.setShopAddress(address.trim());
        await dbObject.setTagline(tagline.trim());
        await dbObject.updateBookName(props.personals.currentBookId, trimmedBusinessName);

        const userData = await dbObject.getUserData();
        const activeBooks = await dbObject.getAllActiveBooks();
        const currentBook = await dbObject.getBook(props.personals.currentBookId);

        props.setUser(userData);
        props.setAllActiveBooks(activeBooks._array);
        props.setCurrentBookData(currentBook);
        setStatus('Profile updated successfully.');
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>Edit profile</Text>
                <Text style={styles.subtitle}>Update your business and owner details for the web build.</Text>

                <Text style={styles.label}>Your name</Text>
                <TextInput value={fullName} onChangeText={setFullName} style={styles.input} placeholder="Owner name" />

                <Text style={styles.label}>Business name</Text>
                <TextInput value={businessName} onChangeText={setBusinessName} style={styles.input} placeholder="Business name" />

                <Text style={styles.label}>Phone number</Text>
                <TextInput value={phoneNumber} onChangeText={setPhoneNumber} style={styles.input} placeholder="Phone number" />

                <Text style={styles.label}>Email</Text>
                <TextInput value={email} onChangeText={setEmail} style={styles.input} placeholder="Email" />

                <Text style={styles.label}>Address</Text>
                <TextInput
                    value={address}
                    onChangeText={setAddress}
                    style={[styles.input, styles.multilineInput]}
                    multiline
                    placeholder="Shop or office address"
                />

                <Text style={styles.label}>Tagline</Text>
                <TextInput value={tagline} onChangeText={setTagline} style={styles.input} placeholder="Optional tagline" />

                {status ? <Text style={styles.status}>{status}</Text> : null}

                <View style={styles.actions}>
                    <Pressable onPress={handleSave} style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>Save profile</Text>
                    </Pressable>

                    <Pressable onPress={() => props.navigation.navigate('BusinessCardEdit')} style={styles.secondaryButton}>
                        <Text style={styles.secondaryButtonText}>Edit business card</Text>
                    </Pressable>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    panel: {
        maxWidth: 820,
        width: '100%',
        alignSelf: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 24,
        padding: 24,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#0f172a',
    },
    subtitle: {
        marginTop: 8,
        marginBottom: 20,
        color: '#475569',
    },
    label: {
        marginBottom: 8,
        color: '#334155',
        fontWeight: '600',
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 14,
        paddingHorizontal: 14,
        backgroundColor: '#ffffff',
        marginBottom: 16,
    },
    multilineInput: {
        height: 96,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
    status: {
        color: '#166534',
        marginBottom: 16,
    },
    actions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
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
    secondaryButton: {
        width: '48.5%',
        height: 50,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#e0e7ff',
    },
    secondaryButtonText: {
        color: '#312e81',
        fontWeight: '700',
    },
});

const mapStateToProps = (state) => {
    const {personals, booksData} = state;
    return {personals, booksData};
};

const mapDispatchToProps = (dispatch) => bindActionCreators({
    setCurrentBookData,
    setAllActiveBooks,
    setUser,
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(ProfileEditScreen);
