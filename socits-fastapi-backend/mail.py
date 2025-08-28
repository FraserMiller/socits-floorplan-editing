#from fastapi_mail import FastMail, ConnectionConfig
#from pydantic import SecretStr
#import os
#from dotenv import load_dotenv
#
#
#def get_env(env : str) -> str:
#    e = os.getenv(env)
#    if e is not None :
#        return e
#    else :
#        return ""
#
#if load_dotenv('.env') == False:
#    raise Exception("Enviroment variables for email not found!")
#
#class MailEnv():
#    MAIL_USERNAME = get_env('MAIL_USERNAME') 
#    MAIL_PASSWORD = get_env('MAIL_PASSWORD')
#    MAIL_FROM = get_env('MAIL_FROM')
#    MAIL_PORT = int(get_env('MAIL_PORT'))
#    MAIL_SERVER = get_env('MAIL_SERVER')
#
#conf = ConnectionConfig(
#        MAIL_USERNAME = MailEnv.MAIL_USERNAME,
#        MAIL_PASSWORD = SecretStr(MailEnv.MAIL_PASSWORD),
#        MAIL_PORT = MailEnv.MAIL_PORT,
#        MAIL_SERVER = MailEnv.MAIL_SERVER,
#        MAIL_FROM = MailEnv.MAIL_FROM,
#        MAIL_STARTTLS = True,
#        MAIL_SSL_TLS = False
#        )
