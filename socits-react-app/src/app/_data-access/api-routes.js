//import Cookies from 'js-cookie';

const API_ADDR = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

export async function userLoginRequest(formData){
    return await fetch(`${API_ADDR}/token`,{
        credentials : "include",
        body: new URLSearchParams(formData),
        method: 'POST',
        headers :{
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": "Bearer " // no token at this point
        }
    })
}

async function fetchCurrentUser(token) {
    const res = fetch(`${API_ADDR}/current_user`, {
        method : 'POST',
        headers : {
            "Authorization" : `Bearer ${token}`
        }
    })
}

export async function checkForCurrentUser(){
    // const token = Cookies.get('socits_token')
    // if(token){
    //     const res = await fetchCurrentUser(token)
    //     if (res.status === 200){
    //         return new Object (res.body)
    //     } else {
    //         return null
    //     }
    // }
}
