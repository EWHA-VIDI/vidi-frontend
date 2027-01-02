# CI 검증

PR마다 Frontend CI가 줄바꿈(LF), lint, format, typecheck, Vitest와 build를 검사한다.
PR Title은 별도 workflow에서 실행하며 커밋 훅과 같은 validator를 사용한다.
제목은 `type(scope): 작업 내용 [VIDI-번호]`로 작성하고 scope는 생략할 수 있다.

```bash
npm run verify
npm run test:conventions
```

컨벤션 검사는 허용한 type, 잘못된 제목, Jira 키 누락·중복 등을 확인한다.
Frontend CI에서 회귀 검사를 실행하고 PR Title은 현재 PR 제목만 검사한다.
commit-msg 훅은 같은 validator를 사용해 형식이 틀린 커밋 메시지를 차단한다.
현재 커밋의 CI와 제목 검사는 모두 통과해야 병합한다.

## 배포

main에 push되면 Frontend Deploy가 Frontend CI를 다시 실행하고, 통과하면 [vidi-infra](https://github.com/EWHA-VIDI/vidi-infra)의 배포 workflow(`deploy-service.yml`)를 `@main`으로 부른다.
이미지를 ARM 러너에서 빌드해 ECR `vidi-frontend`에 커밋 SHA 태그로 올리고 운영 서버에 배포한다. 배포 로직과 서버 설정은 vidi-infra에서 관리한다.
org secret `AWS_ACCOUNT_ID`와 production Environment(배포 브랜치 main)가 있어야 한다.
롤백은 Frontend Deploy를 main에서 수동 실행하고 되돌릴 main 커밋 SHA를 넣는다. CI를 통과한 커밋만 받는다.
