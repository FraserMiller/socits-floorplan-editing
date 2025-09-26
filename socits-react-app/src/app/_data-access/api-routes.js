import {NextResponse as response} from "next/server";

const API_ADDR = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

async function userLoginRequest(formData){
    return await fetch(API_ADDR + '/token',{
        body: new URLSearchParams(formData),
        method: 'POST',
        headers :{
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": "Bearer " // no token at this point
        }
    }).then(response => response.json())
}

// Layout API functions
async function getAuthHeaders() {
    const token = localStorage.getItem('access_token')
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
}

async function getUserLayouts() {
    const headers = await getAuthHeaders()
    return await fetch(API_ADDR + '/layouts', {
        method: 'GET',
        headers: headers
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch layouts')
        }
        return response.json()
    })
}

async function createLayout(layoutData) {
    const headers = await getAuthHeaders()
    return await fetch(API_ADDR + '/layouts', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(layoutData)
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to create layout')
        }
        return response.json()
    })
}

async function updateLayout(layoutId, layoutData) {
    const headers = await getAuthHeaders()
    return await fetch(API_ADDR + `/layouts/${layoutId}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify(layoutData)
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to update layout')
        }
        return response.json()
    })
}

async function deleteLayout(layoutId) {
    const headers = await getAuthHeaders()
    return await fetch(API_ADDR + `/layouts/${layoutId}`, {
        method: 'DELETE',
        headers: headers
    }).then(response => {
        if (!response.ok) {
            throw new Error('Failed to delete layout')
        }
        return response.json()
    })
}

export default userLoginRequest;
export { getUserLayouts, createLayout, updateLayout, deleteLayout };