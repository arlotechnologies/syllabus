import AuthSplit from '@/components/authentication/AuthSplit';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Signup | Syllabus',
};

const page = () => <AuthSplit mode="signup" />;
export default page;
