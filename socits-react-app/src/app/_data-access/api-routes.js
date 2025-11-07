import {NextResponse as response} from "next/server";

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

export async function userLogoutRequest(){
    return fetch(`${API_ADDR}/logout`, {
        method : 'POST',
        credentials : 'include',
    })
}
export async function fetchCurrentUser() {
     return fetch(`${API_ADDR}/current_user`, {
         method : 'GET',
         credentials : 'include',
    })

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

// Layout API functions - using HttpOnly cookies
async function getUserLayouts() {
    return await fetch(API_ADDR + '/layouts', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch layouts')
        }
        return response.json()
    })
}

async function createLayout(layoutData) {
    return await fetch(API_ADDR + '/layouts', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(layoutData)
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to create layout')
        }
        return response.json()
    })
}

async function updateLayout(layoutId, layoutData) {
    return await fetch(API_ADDR + `/layouts/${layoutId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(layoutData)
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to update layout')
        }
        return response.json()
    })
}

async function deleteLayout(layoutId) {
    return await fetch(API_ADDR + `/layouts/${layoutId}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to delete layout')
        }
        return response.json()
    })
}

export async function getAllUsers() {
    return fetch(`${API_ADDR}/admin/users`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch users')
        }
        return response.json()
    })
}

export default userLoginRequest;
export { getUserLayouts, createLayout, updateLayout, deleteLayout };