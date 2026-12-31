import OnlineCodeWorkspace from '../../components/workspaceMode/OnlineCodeWorkspace'
import AiCodeReviewWorkspace from '../../components/aiCodeReview/AiCodeReviewWorkspace'

type WorkspaceModePageProps = {
  mode: 'onlineCode' | 'aiCodeReview'
}

export default function WorkspaceModePage({ mode }: WorkspaceModePageProps) {
  return mode === 'onlineCode' ? <OnlineCodeWorkspace /> : <AiCodeReviewWorkspace />
}
