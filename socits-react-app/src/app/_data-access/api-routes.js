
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

export async function fetchCurrentUser() {
     return await fetch(`${API_ADDR}/current_user`, {
         method : 'GET',
         credentials : 'include',
    }).then(response => response.json()).then(data => data)

}

export async function userSignUpRequest(formData){
    return fetch(`${API_ADDR}/sign_up`,{
        credentials : "include",
        body: new URLSearchParams(formData),
        method: 'POST',
        headers :{
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": "Bearer " // no token at this point
        }
    })
}

