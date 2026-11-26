Biblioteca

Sistema de biblioteca com backend em Java (Spring Boot) e frontend em Angular.

Pré-requisitos
JDK 17 ou superior
Node.js 22 ou superior
PostgreSQL
1. Banco de dados

Crie o banco biblioteca no PostgreSQL (pelo pgAdmin ou pelo terminal):

sql
CREATE DATABASE biblioteca;

Confira usuário e senha do Postgres em src/main/resources/application.properties:

properties
spring.datasource.url=jdbc:postgresql://localhost:5432/biblioteca
spring.datasource.username=postgres
spring.datasource.password=sua_senha

As tabelas são criadas automaticamente na primeira execução.

2. Backend (Java)

Execute a classe BibliotecaApplication pela IDE.

A API sobe em http://localhost:8080 (Swagger: http://localhost:8080/swagger-ui.html).

3. Frontend (Angular)

Com o backend rodando, na pasta do frontend:

bash
npm install
npm start

Acesse http://localhost:4200.
