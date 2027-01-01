# 문제 유형별 표본과 규칙

경로는 docs/rules 기준이다. 파일 이름만으로 판단하지 말고 변경 동작과 실제 원인을 확인한다.

- 캐시 갱신은 서버 데이터를 변경한 PR에서 11-api-query.md, 13-state.md를 확인한다. 조회만 추가한 PR은 제외한다.
- 응답·오류는 해당 호출 경로를 바꾼 PR에서 10-api-contract.md, 12-error-handling.md와 integrate-api의 검증 절차를 대조한다.
- UI 변경은 20-component-structure.md, 22-styling.md와 verify-design의 비교 절차를 확인한다. 폼 변경은 23-forms.md도 본다.
- import·타입·이름 문제는 관련 소스 변경에서 01-lint-format.md, 02-typescript.md, 20-folder-structure.md, 21-naming.md를 확인한다.
- 인증·권한은 로그인, 계정 전환, 보호 화면과 사용자별 캐시를 바꾼 PR에서 12-error-handling.md, 13-state.md를 확인한다.
