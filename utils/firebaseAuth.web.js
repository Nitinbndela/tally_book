const unsupported = () => {
    throw new Error('Firebase phone authentication is not supported in this web build.');
};

const authInstance = () => ({
    currentUser: null,
    onAuthStateChanged: (listener) => {
        if (listener) {
            listener(null);
        }

        return () => {};
    },
    signOut: async () => true,
    verifyPhoneNumber: unsupported,
    signInWithCredential: unsupported,
});

authInstance.PhoneAuthState = {
    AUTO_VERIFIED: 'AUTO_VERIFIED',
    CODE_SENT: 'CODE_SENT',
    AUTO_VERIFY_TIMEOUT: 'AUTO_VERIFY_TIMEOUT',
    ERROR: 'ERROR',
};

authInstance.PhoneAuthProvider = {
    credential: unsupported,
};

export default authInstance;
