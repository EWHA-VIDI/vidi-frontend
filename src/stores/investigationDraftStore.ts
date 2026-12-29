import { create } from 'zustand'

import { useAuthStore } from '@/stores/authStore'

export type InvestigationDraft = {
  result?: 'SUSPECTED' | 'NOT_AD' | 'HOLD' | null
  reason: string
}

// 저장에 실패한 조사 결과를 후보별로 메모리에만 둠. 새로고침하거나 로그아웃하면 사라짐
type InvestigationDraftState = {
  drafts: Partial<Record<number, InvestigationDraft>>
  setDraft: (candidateId: number, draft: InvestigationDraft) => void
  removeDraft: (candidateId: number) => void
  clearDrafts: () => void
}

export const useInvestigationDraftStore = create<InvestigationDraftState>((set) => ({
  drafts: {},
  setDraft: (candidateId, draft) =>
    set((state) => ({ drafts: { ...state.drafts, [candidateId]: draft } })),
  removeDraft: (candidateId) =>
    set((state) => ({ drafts: { ...state.drafts, [candidateId]: undefined } })),
  clearDrafts: () => set({ drafts: {} }),
}))

// 같은 브라우저에서 다른 조사관이 로그인해도 이전 조사관이 쓴 내용이 보이지 않게 함
useAuthStore.subscribe((state) => {
  if (!state.accessToken) useInvestigationDraftStore.getState().clearDrafts()
})
