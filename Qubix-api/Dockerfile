# Stage 1: Build JAR bằng Maven + JDK 21
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /build

COPY pom.xml .
RUN mvn -B dependency:go-offline

COPY src ./src
RUN mvn -B clean package -DskipTests

# Stage 2: Runtime nhẹ bằng JRE 21 (tối ưu vừa khít gói Render Free 512 MB RAM)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=builder /build/target/qubix-api-*.jar app.jar
COPY uploads/ /app/uploads/

ENV JAVA_OPTS="-Xms96m -Xmx240m -XX:MaxMetaspaceSize=144m -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Djava.awt.headless=true"
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
