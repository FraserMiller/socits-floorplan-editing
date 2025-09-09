'use client'
import SignUpForm from './SignupForm'
export default function signUp(){

    async function handleSignUpSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.target)

    }
    return(
        <div className={"flex-1 m-20 border-2 border-gray-700/50 rounded-xl"}>
            <div className="flex">
                <SignUpForm onSubmit={handleSignUpSubmit}/>
            </div>
        </div>
    )
}