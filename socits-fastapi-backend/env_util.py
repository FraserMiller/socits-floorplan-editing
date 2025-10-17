import os
from dotenv import load_dotenv
class EnviromentException(Exception):
    pass

def load_mode_env_vars(mode : str):
    modes=["DEV"]
    if not (mode in modes):
        raise EnviromentException(f"Mode '{mode}' is invalid. Existing modes : {modes}")
    if mode == "DEV":
        dev_path = ".env_api_dev"
        if not (load_dotenv(dev_path)):
            raise EnviromentException(f"Unable to load env vars for dev @ '{dev_path}'")
        return
def get_env_var(name : str, err_msg : str = "") -> str:
    var = os.getenv(name)
    if var == None:
        if err_msg == "":
            raise EnviromentException(f"Unable to read enviroment variable {name}")
        else:
            raise EnviromentException(err_msg)
    return var
