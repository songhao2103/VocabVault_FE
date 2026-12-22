import { BookA, Languages, MessageCircleQuestion, ShieldX, SpellCheck } from 'lucide-react'
import { Link } from 'react-router'
import {
  AppButton,
  AppCard,
  AppEmptyState,
  AppLoading,
  AppTabs,
  PageContainer,
} from '@/components/common'
import { AiAskChat } from '../components/ai-ask-chat'
import { AiSentenceChecker } from '../components/ai-sentence-checker'
import { AiWordLookup } from '../components/ai-word-lookup'
import { WORDS_PATH } from '../constants'
import { useAiAccess } from '../hooks/use-ai-access'

/** AI assistant: dictionary (en ↔ vi, in context) and sentence checking. */
export function AiAssistantPage() {
  const { allowed, pending } = useAiAccess()
  return (
    <PageContainer
      title="Trợ lý AI"
      description="Tra từ như từ điển và chấm câu tiếng Anh. Nội dung do AI sinh, có thể khác nhau giữa các lần tra."
      width="narrow"
      actions={
        <AppButton asChild variant="outline">
          <Link to={WORDS_PATH}>
            <BookA />
            Sổ từ vựng
          </Link>
        </AppButton>
      }
    >
      {pending && <AppLoading variant="page" />}
      {!allowed && !pending && (
        <AppCard>
          <AppEmptyState
            icon={<ShieldX />}
            title="Bạn chưa có quyền dùng Trợ lý AI"
            description="Liên hệ quản trị viên để được cấp quyền AiAssistant.Use."
          />
        </AppCard>
      )}
      {allowed && (
        <AppTabs
          items={[
            {
              value: 'lookup',
              label: 'Tra từ',
              icon: <Languages />,
              content: (
                <AppCard>
                  <AiWordLookup />
                </AppCard>
              ),
            },
            {
              value: 'sentence',
              label: 'Kiểm tra câu',
              icon: <SpellCheck />,
              content: (
                <AppCard description="Dán một câu bất kỳ để AI sửa lỗi và dịch; nhập thêm từ đang học để luyện đặt câu với từ đó.">
                  <AiSentenceChecker />
                </AppCard>
              ),
            },
            {
              value: 'ask',
              label: 'Hỏi AI',
              icon: <MessageCircleQuestion />,
              content: (
                <AppCard description="Hỏi bất kỳ điều gì về từ vựng, ngữ pháp, cách dùng hay dịch thuật.">
                  <AiAskChat field="General" getContext={() => ({})} />
                </AppCard>
              ),
            },
          ]}
        />
      )}
    </PageContainer>
  )
}
