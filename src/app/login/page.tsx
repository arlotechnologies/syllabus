import AuthSplit from '@/components/authentication/AuthSplit';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Login | Syllabus',
};

const page = () => <AuthSplit mode="login" />;
export default page;
