import React, { ReactNode } from "react"
import Providers from "./providers";
import { Metadata } from "next";
import { getClient, getConfig } from "@/lib/database/get";
import { Layout } from "@/modules/common/layout";

interface Props {
    children?: ReactNode;
    params: {
        app: string;
        chain: string;
    };
}

export async function generateMetadata(
    { params }: Props,
): Promise<Metadata> {
    try {
        const client = await getClient(params.chain);
        const config = await getConfig(client, params.app);
        return {
            title: config.name,
            openGraph: {
                images: ['/logo.png'],
                'title': config.name,
                'releaseDate': config.modifiedDate,
                'creators': config.twitter
            },
        }
    } catch (error) {
        console.error('Error generating metadata:', error);
        return {
            title: 'AI NFT Marketplace',
        }
    }
}

const RootLayout = async (props: Props) => {
    const { children, params } = props;
    try {
        const client = await getClient(params.chain);
        const config = await getConfig(client, params.app);
        return (
            <Providers config={config}>
                <Layout>
                    {children}
                </Layout>
            </Providers>
        )
    } catch (error) {
        console.error('Error loading app layout:', error);
        // Use default config as fallback
        const { APP_ENV } = await import('@/appEnv');
        return (
            <Providers config={APP_ENV.DEFAULT_CONFIG}>
                <Layout>
                    {children}
                </Layout>
            </Providers>
        )
    }
}

export default RootLayout