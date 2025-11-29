import { cache } from 'react'
import { apolloClient } from '../graphql'
import { IChainConfigQuery, refetchChainConfigQuery } from '@andromedaprotocol/gql/dist/__generated/react'
import { CosmWasmClient } from '@cosmjs/cosmwasm-stargate';
import { APP_ENV } from '@/appEnv';
import { IAllKeysQuery, IAllKeysQueryResponse, IGetKeyQuery, IGetKeyQueryResponse } from './types';
import { IConfig } from '../app/types';

export const getClient = cache(async (chainId: string) => {
    try {
        const config = await apolloClient.query<IChainConfigQuery>(refetchChainConfigQuery({ identifier: chainId }));
        if (!config.data?.chainConfigs?.config?.chainUrl) {
            throw new Error(`No chain configuration found for ${chainId}`);
        }
        const client = await CosmWasmClient.connect(config.data.chainConfigs.config.chainUrl);
        return client;
    } catch (error) {
        console.error(`Error getting client for chain ${chainId}:`, error);
        throw error;
    }
})

export const getConfig = cache(async (client: CosmWasmClient, key: string) => {
    const chainId = await client.getChainId();
    if (key === APP_ENV.DEFAULT_CONFIG.id && chainId === APP_ENV.DEFAULT_CONFIG.chainId) return APP_ENV.DEFAULT_CONFIG;
    const databaseAddress = APP_ENV.DATABASE[chainId];
    if (!databaseAddress) {
        // Return default config if database is not configured for this chain
        return APP_ENV.DEFAULT_CONFIG;
    }
    const query: IGetKeyQuery = {
        "get_value": {
            "key": key
        }
    }
    const rawConfig: IGetKeyQueryResponse = await client.queryContractSmart(databaseAddress, query);
    const config: IConfig = JSON.parse(rawConfig.value.string);
    config.id = key;
    return config;
})

export const getAllApps = cache(async (client: CosmWasmClient) => {
    const chainId = await client.getChainId();
    const databaseAddress = APP_ENV.DATABASE[chainId];
    if (!databaseAddress) {
        // Return empty array if database is not configured for this chain
        return [];
    }
    const query: IAllKeysQuery = {
        "all_keys": {
        }
    }
    console.log(databaseAddress, chainId, "DB");
    const keys: IAllKeysQueryResponse = await client.queryContractSmart(databaseAddress, query);
    return keys;
})