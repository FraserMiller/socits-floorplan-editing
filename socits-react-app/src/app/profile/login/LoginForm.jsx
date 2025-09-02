'use client'

function LoginForm(props) {

    // method=post not required, but good to have in case event.preventDefault() is missing for some reason
    // Template from https://tailwindcss.com/plus/ui-blocks/application-ui/forms/sign-in-forms
    return(
        <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-sm">
                <h2 className="mt-10 text-center text-2xl/9 font-bold tracking-tight text-black">Sign in to your
                    account</h2>
            </div>

            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
                <form action="#" method="POST" className="space-y-6" onSubmit={props.loginMethod}>
                    <div>
                        {/*The backend takes a form with a username field, which means we have to put email as username got non-user facing ids and such*/}
                        <label htmlFor="username" className="block text-sm/6 font-bold text-grey-900">Email
                            address</label>
                        <div className="mt-2">
                            <input id="username" type="email" name="username" required autoComplete="username"
                                   className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-grey/900 outline-1 -outline-offset-1 outline-grey/10 placeholder:text-gray-100 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"/>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="password"
                                   className="block text-sm/6 font-bold text-gray-900">Password</label>
                            {/*<div className="text-sm">*/}
                            {/*    <a href="#" className="font-semibold text-indigo-400 hover:text-indigo-300">Forgot*/}
                            {/*        password?</a>*/}
                            {/*</div>*/}
                        </div>
                        <div className="mt-2">
                            <input id="password" type="password" name="password" required
                                   autoComplete="current-password"
                                   className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-gray/900 outline-1 -outline-offset-1 outline-grey/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"/>
                        </div>
                    </div>

                    <div>
                        <button type="submit"
                                className="flex w-full justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"> Login
                        </button>
                    </div>
                </form>

                {/*<p className="mt-10 text-center text-sm/6 text-gray-400">*/}
                {/*    Not a member?*/}
                {/*    <a href="#" className="font-semibold text-indigo-400 hover:text-indigo-300">Start a 14 day free*/}
                {/*        trial</a>*/}
                {/*</p>*/}
            </div>
        </div>
    )
}

export default LoginForm;
