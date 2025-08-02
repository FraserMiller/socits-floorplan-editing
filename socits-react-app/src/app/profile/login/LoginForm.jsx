'use client'

function LoginForm(props) {

    // method=post not required, but good to have in case event.preventDefault() is missing for some reason
    return(
        <form method={"post"} onSubmit={props.loginMethod}>
            <label>Email:</label><br/>
            <input type={"text"} id={"username"} name={"username"}/><br/>
            <label>Password:</label><br/>
            <input type={"password"} id={"password"} name={"password"}/><br/>
            <button type={"submit"}>Login</button>
        </form>
    )
}

export default LoginForm;
