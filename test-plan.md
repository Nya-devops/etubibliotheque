
# TEST PLAN – EtuBibliothèque

## Strategy

The plan follows the **test pyramid**: many fast unit tests at the bottom, fewer integration tests in the middle, and a few end-to-end (E2E) tests at the top.

| Level                          | Tool                                                              | What is tested                                                               | Speed            |
| ------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------- |
| Unit (back-end)                | JUnit 5 + Mockito                                                 | Each service alone, dependencies replaced by mocks                           | Very fast (~1 s) |
| Integration (back-end)         | Spring Boot Test + MockMvc + Testcontainers (MySQL 8.4 in Docker) | Real HTTP request through controller, service and database                   | Slower (~40 s)   |
| Unit / integration (front-end) | Jest                                                              | Angular services and pages (components), back-end calls faked                | Fast             |
| End-to-end (front-end)         | Cypress                                                           | Full user journeys in a real browser, API calls mocked with `cy.intercept` | Slowest          |

**Priority:** simple cases first (happy path), then more complex cases. Error cases are marked *error case* so they can be identified easily.

**Coverage target:** at least 80 % for the back-end (JaCoCo report), the front-end (Jest report) and E2E (Cypress report).

**Test data:** JOHNNY BRAVO and SOPHIE CLARKE, with `@example.com` emails (domain reserved for testing).

## Existing tests (provided)

| File                   | Level       | Cases                                                                                                                                     |
| ---------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `UserServiceTest`    | Unit        | register with null user → IllegalArgumentException; register existing login → IllegalArgumentException; register new user → user saved |
| `UserControllerTest` | Integration | POST /api/register with empty body → 400; with existing login → 400; with valid data → 201                                             |

# BACK-END – Unit tests (services)

## StudentService :

| #     | Method                             | Mock Data (GIVEN)                                                                                                                                    | Input (WHEN)                                                                                                                                         | Expected Output (THEN)                                                                                                                                                                                |
| ----- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | createStudent                      | Repository **SAVE** returns:<br /><br />- id = 1<br />- first name = JOHNNY<br />- last name = BRAVO<br />- email = johnny.bravo@example.com | **StudentRequestDTO :**<br />first name = JOHNNY<br />last name = BRAVO<br />email = johnny.bravo@example.com                                  | Returns a **StudentResponseDTO** with corresponding data for **id = 1**; <br /><br />*- save* is called once                                                                         |
| 2     | getAllStudents                     | Repository returns:<br /><br />- id 1 = JOHNNY BRAVO<br />- id 2 = SOPHIE CLARKE                                                                   | *                                                                                                                                                    | Returns **list** containing all data for corresponding 2 students.<br /><br />- List of StudentResponseDTO                                                                                     |
| 3     | getStudentById                     | Repository returns:<br /><br />- id 1= JOHNNY BRAVO                                                                                                 | **id** = 1                                                                                                                                     | returns a StudentResponseDTO matching ID: 1                                                                                                                                                         |
| 4     | updateStudent                      | Repository returns:<br /><br />- id = 1<br />- first name = JOHNNY <br />- last name = BRAVO<br />- email = johnny.bravo@example.com               | **id** = 1<br /><br />**StudentRequestDTO :**<br />first name = SOPHIE<br />last name = CLARKE<br />email = sophie.clarke@example.com | returns a StudentResponseDTO with updated data;<br /><br />- id = 1<br />- first name = SOPHIE<br />- last name = CLARKE<br />- email = sophie.clarke@example.com<br /><br />*save* is called once |
| 5     | deleteStudent                      | -                                                                                                                                                    | **id** = 1                                                                                                                                     | *deleteByID* is called once with corresponding ID                                                                                                                                                   |
| Bonus | getStudentByID<br />*error case* | Repository finds nothing: <br />(empty)                                                                                                              | **id** = 5                                                                                                                                     | Throws *EntityNotFoundException*                                                                                                                                                                  |

## UserService.Login :

| # | Method                          | Mock Data (GIVEN)                                                                                                                                                                                                                | Input (WHEN)                                                                     | Expected Output (THEN)                                          |
| - | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1 | login                           | **userRepository** returns:<br />- login = john_doe<br />- password = hashed<br /><br />**passwordEncoder** returns:<br />- matches = TRUE<br /><br />**jwtService** returns:<br />- token = "fake-token-0123" | <br />**Credentials:**<br />login = "john_doe",<br />password = "password" | Returns:<br />  **jwtService** Token = "fake-token-0123" |
| 2 | login<br /><br />*error case* | Repository finds nothing: <br />(empty)                                                                                                                                                                                          | **Credentials:**<br />login = "john_doe",<br />password = "password"       | Throws *BadCredentialsException*                              |
| 3 | login<br /><br />*error case* | <br />**userRepository** returns:<br />login = john_doe<br />password = hashed<br /><br />**passwordEncoder** returns:<br /> matches = ***FALSE***                                                           | **Credentials:**<br />login = "john_doe",<br />password = "wrong-password" | Throws *BadCredentialsException*                             |

## JwtService :

| # | Method                                          | Setup (GIVEN)                                                                            | Input (WHEN)                                    | Expected output (THEN)                                 |
| - | ----------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------ |
| 1 | generateToken + extractUsername                 | **Settings:**<br /> secret = a test secret,<br />`expirationMs`= 3600000 (1 h) | **userDetails**: <br />login = "john_doe" | `extractUsername(token)`returns "**john_doe**" |
| 2 | <br />extractUsername<br /><br />*error case* | **Settings:**<br />`secret`= a test secret                                       | **token** = "not-a-real-token"            | Throws a *JwtException*                             |

# BACK-END – Integration tests (controllers)

## StudentController

All student routes require a JWT. **Common GIVEN:** a staff user is registered and logged in through `UserService`, and its token is sent as `Authorization: Bearer <token>`. Tables are emptied after each test.

| # | Endpoint                               | GIVEN (database)   | WHEN (request)                                                         | THEN (response)                                   |
| - | -------------------------------------- | ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------- |
| 1 | POST /api/students                     | empty              | body: JOHNNY / BRAVO / johnny.bravo@example.com                        | **201** (created)                           |
| 2 | GET /api/students                      | JOHNNY BRAVO saved | no body                                                                | **200**                                     |
| 3 | GET /api/students/{id}                 | JOHNNY BRAVO saved | id of JOHNNY BRAVO                                                     | **200**                                     |
| 4 | PUT /api/students/{id}                 | JOHNNY BRAVO saved | id of JOHNNY BRAVO + body: SOPHIE / CLARKE / sophie.clarke@example.com | **200**                                     |
| 5 | DELETE /api/students/{id}              | JOHNNY BRAVO saved | id of JOHNNY BRAVO                                                     | **204** + student no longer in the database |
| 6 | POST /api/students<br />*error case* | empty              | empty body                                                             | **400** (required fields missing)           |
| 7 | GET /api/students<br />*security*    | empty              | **no token**                                                     | **401** (route protected)                   |

# FRONT-END – Unit and integration tests (Jest)

## Services (back-end calls checked with `HttpTestingController`, no real server)

| # | Service.method                             | Input (WHEN)           | Expected (THEN)                                     |
| - | ------------------------------------------ | ---------------------- | --------------------------------------------------- |
| 1 | UserService *(provided test, unchanged)* | –                     | service is created                                  |
| 2 | StudentService.getAllStudents              | –                     | sends **GET /api/students**, returns the list |
| 3 | StudentService.getStudentById              | id = 1                 | sends **GET /api/students/1**                 |
| 4 | StudentService.createStudent               | JOHNNY BRAVO           | sends **POST /api/students** with that body   |
| 5 | StudentService.updateStudent               | id = 1 + SOPHIE CLARKE | sends **PUT /api/students/1** with that body  |
| 6 | StudentService.deleteStudent               | id = 1                 | sends **DELETE /api/students/1**              |

## Pages (services replaced by fakes)

| # | Page                                    | GIVEN / WHEN                            | Expected (THEN)                                              |
| - | --------------------------------------- | --------------------------------------- | ------------------------------------------------------------ |
| 1 | Register *(provided test, unchanged)* | page opens                              | page is created                                              |
| 2 | Login                                   | page opens                              | page is created                                              |
| 3 | Login                                   | valid form, back-end returns a token    | token saved in localStorage, redirect to **/students** |
| 4 | Student list                            | page opens, back-end returns 2 students | 2 students loaded                                            |
| 5 | Student list                            | "Delete" clicked on student 1           | `deleteStudent(1)` called                                  |
| 6 | Student form (add)                      | valid form submitted                    | `createStudent` called, redirect to **/students**    |
| 7 | Student details                         | URL `students/1`                      | student 1 loaded                                             |

# FRONT-END – End-to-end tests (Cypress)

All back-end calls are mocked with `cy.intercept`, so no back-end or database is needed. Order: simple forms first, then student pages. Every screen has at least one journey (7 of 7 journeys covered). **E2E code coverage** is measured during the Cypress run (report in `coverage-e2e/index.html`, target 80% lines).

| # | Screen              | User journey                | Mocked API                       | Expected (THEN)                                   |
| - | ------------------- | --------------------------- | -------------------------------- | ------------------------------------------------- |
| 1 | Register            | fill form, click "Register" | POST /api/register → 201        | user lands on **/login**                    |
| 2 | Login               | fill form, click "Login"    | POST /api/login → token         | user lands on **/students**                 |
| 3 | Student list        | open the list               | GET /api/students → 2 students  | 2 rows displayed                                  |
| 4 | Student list        | delete a student            | DELETE /api/students/1 → 204    | list reloaded with 1 student                      |
| 5 | Student form (add)  | fill form, save             | POST /api/students → 201        | user back on **/students**                  |
| 6 | Student form (edit) | change a name, save         | GET + PUT /api/students/1 → 200 | form pre-filled, user back on **/students** |
| 7 | Student details     | click "View"                | GET /api/students/1              | student's data displayed                          |
