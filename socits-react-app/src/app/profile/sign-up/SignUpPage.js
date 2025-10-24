'use client'
import SignUpForm from './SignupForm'
import {useState} from "react";
import {redirect, RedirectType} from "next/navigation";
import {userSignUpRequest} from '/src/app/_data-access/api-routes'

export default function signUp(){

    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [error, setError] = useState(null);

    async function handleSignUpSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.target)
        const response =  await userSignUpRequest(formData)
        if(response.status === 200){
            console.log("SignUp Success")
            redirect("/profile/login", RedirectType.replace)
        }else{
            setError(await response.json().then(data => data.detail))
        }
    }

    return(
        <div className={"flex-1 m-20 border-2 border-gray-700/50 rounded-xl"}>
            <div className="flex">
                <SignUpForm onSubmit={handleSignUpSubmit} error={error} />
            </div>
        </div>
    )
}