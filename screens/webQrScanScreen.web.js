import React, {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';

export default function webQrScanScreen() {
    const [sessionId, setSessionId] = useState('');
    const [status, setStatus] = useState('');

    const handleSubmit = async () => {
        if (!sessionId.trim()) {
            setStatus('Enter a session id or QR code value.');
            return;
        }

        setStatus('Web QR sign-in requires the authenticated mobile flow, which is not available in this browser build yet. You can still copy and reuse the session value manually.');
    };

    return (
        <ScrollView contentContainerStyle={styles.page}>
            <View style={styles.panel}>
                <Text style={styles.title}>Lekha Jhokha Web</Text>
                <Text style={styles.subtitle}>
                    Paste the scanned session or login value here. This route is stable on web, even though native-auth QR login still needs the mobile flow.
                </Text>

                <Text style={styles.label}>Session value</Text>
                <TextInput value={sessionId} onChangeText={setSessionId} style={styles.input} placeholder="Paste QR value" />

                <Pressable onPress={handleSubmit} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonText}>Use session value</Text>
                </Pressable>

                {status ? <Text style={styles.status}>{status}</Text> : null}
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
        color: '#64748b',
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
    primaryButton: {
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4e54c8',
    },
    primaryButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    status: {
        marginTop: 16,
        color: '#475569',
        lineHeight: 22,
    },
});
