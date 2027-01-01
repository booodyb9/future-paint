import {StandardPage} from '../components/page-body';import {pageMetadata} from '../lib/seo';export const dynamic='force-static';
export const revalidate=3600;
export const generateMetadata=()=>pageMetadata('areas');export default function Page(){return <StandardPage slug="areas"/>}
