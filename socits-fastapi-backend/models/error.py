from pydantic import BaseModel
from typing import Any, Union

class Error_Obj(BaseModel):
    error_type : str
    error_msg : str
    error_loc : str


# This is taken from the pydantic docs, see https://docs.pydantic.dev/latest/errors/errors/#customize-error-messages
async def loc_to_dot_sep(loc: tuple[Union[str, int], ...]) -> str:
    path = ''
    for i, x in enumerate(loc):
        if isinstance(x, str):
            if i > 0:
                path += '.'
            path += x
        elif isinstance(x, int):
            path += f'[{x}]'
        else:
            raise TypeError('Unexpected type')
    return path
