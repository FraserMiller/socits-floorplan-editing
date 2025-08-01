import {NextResponse as response} from "next/server";

const API_ADDR = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

async function userLoginRequest(FormData){
    return await fetch(`${API_ADDR}/token`,{
        body: FormData,
        method: 'POST'
    }).then(response => response.json())
}

export default userLoginRequest;