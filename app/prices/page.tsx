import {StandardPage} from '../components/page-body';import {pageMetadata} from '../lib/seo';export const dynamic='force-static';
export const revalidate=3600;
export const generateMetadata=()=>pageMetadata('prices');export default function Page(){return <StandardPage slug="prices"/>}
