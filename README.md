# World Trip Club - 게시판 프로젝트

Spring Boot 기반 게시판 애플리케이션입니다.

## 🚀 실행 방법

### 방법 1: IDE에서 실행 (추천)
1. IntelliJ IDEA 또는 Eclipse에서 프로젝트 열기
2. `WorldTripClubApplication.java` 파일을 열기
3. `main` 메서드 옆의 실행 버튼 클릭 또는 `Shift + F10` (IntelliJ)

### 방법 2: Maven이 설치된 경우
```bash
# Maven 설치 확인
mvn -version

# 프로젝트 빌드 및 실행
mvn spring-boot:run
```

### 방법 3: Maven Wrapper 사용 (Maven 설치 불필요)
```bash
# Windows
mvnw.cmd spring-boot:run

# 또는 빌드 후 실행
mvnw.cmd clean install
java -jar target/world-trip-club-1.0.0.jar
```

## 📋 사전 요구사항
- Java 17 이상
- Maven (선택사항, IDE에서 실행 시 불필요)

## 🌐 접속 정보
애플리케이션 실행 후:
- 웹 페이지: http://localhost:8080
- API: http://localhost:8080/api/posts
- H2 콘솔: http://localhost:8080/h2-console

## 🔧 문제 해결

### 포트 8080이 이미 사용 중인 경우
`src/main/resources/application.properties` 파일에서 포트를 변경:
```properties
server.port=8081
```

### Maven이 설치되지 않은 경우
1. IDE에서 실행 (가장 간단)
2. 또는 Maven Wrapper 추가 후 사용
