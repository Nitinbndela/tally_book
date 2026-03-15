import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';

const fetchTemplate = async (requireStatement) => {
    try{
        if (typeof requireStatement === 'string') {
            return requireStatement
        }

        const asset = Asset.fromModule(requireStatement)

        if(!asset.localUri) {
            await asset.downloadAsync()
            const str = await FileSystem.readAsStringAsync(asset.localUri || asset.uri)
            return str
        }
        else {
            const str = await FileSystem.readAsStringAsync(asset.localUri)
            return str
        }
    }
    catch (e) {
       throw e
    }

}

export default fetchTemplate
