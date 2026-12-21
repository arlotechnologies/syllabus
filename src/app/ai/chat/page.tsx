import AIWorkspace from '@/features/syllabus-ai/components/AIWorkspace';
import '../studio.css';

export const metadata = { title: 'Chat with Syllabus AI', robots: { index: false } };

export default function ChatPage() {
  return <AIWorkspace />;
}
