'use client'
import userLoginRequest from '/src/app/_data-access/api-routes'
import LoginForm from './LoginForm'
function Login(){

    async function onSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.target)
        const response = await userLoginRequest(formData)
        console.log(response)
    }

    return(
        <div>
            <h1>LOGIN</h1>
            <LoginForm loginMethod={onSubmit}/>
        </div>
    )
}

export default Login;