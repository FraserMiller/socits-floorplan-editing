# socits-floorplan-editing

## Dev Info
This section contains any info which would be useful to devs current and future. Information is subject to change with later iterations. If any information is made irelevant, then please correct this document when convinient. If there's anything that you feel should be added, please feel free to do so, but try not to duplicate info or create whole new sections where existing sections could me ammended.

---

### Docker instance
#### Adminer
Adminer gives us direct access to the Postres instance. You can access it via localhost:8080. To login via Adminer:

* Make sure the DB instance is "Postgress"
* The DB name is "db-1"
* The user is "postgres"
* Password is in the docker-compose.yml
* data is left blank

This should give you access.
#### Enviroment Variables
As of the current iteration, we only use enviroment variables to switch between the production and testing database. This also involves two seperate written `docker-compose` files. One with `test-db` (development/text db) and the other with `db` (the production db). This is done to completely seperate the two in order to avoid any possible mix up between the two databases.

- The backend enviroment file is `{PROJECT ROOT}/socits-fastapi-backend/.env_api`
- There is currently no enviroment variable files related to the front end.

`.env_api` currently hold the mode and the database url information used by `sqlmodel`.
- **SOCITS_MODE** : either "DEV", "TEST" or "PROD". This is used to in the `main.lifespan` function to initalise the test users when in "DEV" or "TEST" mode. Aside from that, it's used in a print statement that displays the current mode on docker-compose start up.
- **DB_\***: variables that hold values used when defining the database url. This tells the fastAPI instance which database it's to connect to in `{PROJECT ROOT}/socits-fastapi-backend/db_interface/db_url.py`. See this [GeekForGeeks article on connecting DB using SQLAlchemy][https://www.geeksforgeeks.org/python/connecting-to-sql-database-using-sqlalchemy-in-python/] for more information. You can find infomration regarding the DB instance in the `{PROJECT ROOT}/docker-compose.yml`.
## Name
Socits-floorplan-editing

## Description
[todo]

## Badges
On some READMEs, you may see small images that convey metadata, such as whether or not all the tests are passing for the project. You can use Shields to add some to your README. Many services also have instructions for adding a badge.

## Visuals
Depending on what you are making, it can be a good idea to include screenshots or even a video (you'll frequently see GIFs rather than actual videos). Tools like ttygif can help, but check out Asciinema for a more sophisticated method.

## Installation
Within a particular ecosystem, there may be a common way of installing things, such as using Yarn, NuGet, or Homebrew. However, consider the possibility that whoever is reading your README is a novice and would like more guidance. Listing specific steps helps remove ambiguity and gets people to using your project as quickly as possible. If it only runs in a specific context like a particular programming language version or operating system or has dependencies that have to be installed manually, also add a Requirements subsection.

## Usage
Use examples liberally, and show the expected output if you can. It's helpful to have inline the smallest example of usage that you can demonstrate, while providing links to more sophisticated examples if they are too long to reasonably include in the README.

## Support
Tell people where they can go to for help. It can be any combination of an issue tracker, a chat room, an email address, etc.

## Roadmap
If you have ideas for releases in the future, it is a good idea to list them in the README.

## Contributing
State if you are open to contributions and what your requirements are for accepting them.

For people who want to make changes to your project, it's helpful to have some documentation on how to get started. Perhaps there is a script that they should run or some environment variables that they need to set. Make these steps explicit. These instructions could also be useful to your future self.

You can also document commands to lint the code or run tests. These steps help to ensure high code quality and reduce the likelihood that the changes inadvertently break something. Having instructions for running tests is especially helpful if it requires external setup, such as starting a Selenium server for testing in a browser.

## Authors and acknowledgment
Show your appreciation to those who have contributed to the project.

## License
For open source projects, say how it is licensed.

## Project status
If you have run out of energy or time for your project, put a note at the top of the README saying that development has slowed down or stopped completely. Someone may choose to fork your project or volunteer to step in as a maintainer or owner, allowing your project to keep going. You can also make an explicit request for maintainers.
