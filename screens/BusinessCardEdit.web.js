import React, {useEffect, useState} from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import dbObject from '../components/database/db';

export default function BusinessCardEdit({navigation}) {
    const [businessName, setBusinessName] = useState('');
    const [userName, setUserName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [gstNumber, setGstNumber] = useState('');
    const [businessType, setBusinessType] = useState('');
    const [address, setAddress] = useState('');
    const [email, setEmail] = useState('');
    const [designation, setDesignation] = useState('');
    const [status, setStatus] = useState('');

    useEffect(() => {
        const loadData = async () => {
            const cards = await dbObject.getVisitingCard();
            const card = cards._array[0];

            if (card) {
                setBusinessName(card.BUSINESS_NAME || '');
                setUserName(card.USER_NAME || '');
                setPhoneNumber(String(card.PH_NO || ''));
                setGstNumber(card.GST_NO || '');
                setBusinessType(card.BUSINESS_TYPE || '');
                setAddress(card.ADDRESS || '');
                setEmail(card.EMAIL || '');
                setDesignation(card.DESIGNATION || '');
            }
        };

        loadData();
    }, []);

    const handleSave = async () => {
        if (!businessName.trim() || !userName.trim()) {
            setStatus('Business name and owner name are required.');
            return;
        }

        await dbObject.upsertVisitingCard({
            BUSINESS_NAME: businessName.trim(),
            USER_NAME: userName.trim(),
            PH_NO: phoneNumber.trim(),
            GST_NO: gstNumber.trim(),
            BUSINESS_TYPE: businessType.trim(),
            ADDRESS: address.trim(),
            EMAIL: email.trim(),
            DESIGNATION: designation.trim(),
        });

        setStatus('Business card saved.');
        navigation.goBack();
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>Business card details</Text>
                <Text style={styles.subtitle}>Create or update the card data used by the web preview.</Text>

                <Text style={styles.label}>Business name</Text>
                <TextInput value={businessName} onChangeText={setBusinessName} style={styles.input} placeholder="Business name" />

                <Text style={styles.label}>Owner name</Text>
                <TextInput value={userName} onChangeText={setUserName} style={styles.input} placeholder="Owner name" />

                <Text style={styles.label}>Designation</Text>
                <TextInput value={designation} onChangeText={setDesignation} style={styles.input} placeholder="Owner" />

                <Text style={styles.label}>Business type</Text>
                <TextInput value={businessType} onChangeText={setBusinessType} style={styles.input} placeholder="Retail, services, etc." />

                <Text style={styles.label}>Phone number</Text>
                <TextInput value={phoneNumber} onChangeText={setPhoneNumber} style={styles.input} placeholder="Phone number" />

                <Text style={styles.label}>Email</Text>
                <TextInput value={email} onChangeText={setEmail} style={styles.input} placeholder="Email address" />

                <Text style={styles.label}>GST number</Text>
                <TextInput value={gstNumber} onChangeText={setGstNumber} style={styles.input} placeholder="GST number" />

                <Text style={styles.label}>Address</Text>
                <TextInput
                    value={address}
                    onChangeText={setAddress}
                    style={[styles.input, styles.multilineInput]}
                    multiline
                    placeholder="Business address"
                />

                {status ? <Text style={styles.status}>{status}</Text> : null}

                <Pressable onPress={handleSave} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonText}>Save business card</Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    page: {
        flexGrow: 1,
        padding: 24,
        backgroundColor: '#eef2ff',
    },
    panel: {
        width: '100%',
        maxWidth: 760,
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
    primaryButton: {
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
});
