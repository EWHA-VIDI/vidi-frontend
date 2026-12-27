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

main에 push되면 Frontend Deploy가 Frontend CI를 다시 실행하고, 통과하면 이미지를 ECR `vidi-frontend`에 커밋 SHA 태그로 올려 운영 서버에 배포한다.
운영 EC2가 ARM(t4g)이라 ARM 러너에서 빌드한다. 서버의 compose 파일과 배포 스크립트는 [vidi-infra](https://github.com/EWHA-VIDI/vidi-infra)의 `deploy/`에 있다.
production Environment의 secret `AWS_DEPLOY_ROLE_ARN`이 있어야 하고, Environment는 배포 브랜치를 main으로 제한한다.
롤백은 Frontend Deploy를 main에서 수동 실행하고 되돌릴 main 커밋 SHA를 넣는다.
