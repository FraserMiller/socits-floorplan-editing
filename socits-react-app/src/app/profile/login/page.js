'use client'
import userLoginRequest from '/src/app/_data-access/api-routes'
import LoginForm from './LoginForm'
function Login(){

    // check for access token
    if(localStorage.getItem('socits_access_guss_2025')){

    }

    async function onSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.target)
        const response = await userLoginRequest(formData)
        if(response.status === 200){
            console.log("Login Success")
        }else if(response.status === 401){
            console.log("Login Failed: Invalid Credentials")
        }else{
            // Assume something went wrong (500 or other)
            console.log("Login Failed: Something went wrong!")
        }
    }

    return(
        <div>
            <LoginForm loginMethod={onSubmit}/>
        </div>
    )
}

export default Login;