
export default function SignUpForm(props){
    return (
        <form onSubmit={props.onSubmit}>
            <div className="flex flex-col m-20">
                <h2 className="text-base/7 font-semibold text-gray-900">Creating an account with us</h2>
                <p className="mt-1 text-sm/6 text-gray-600">Enter the required information bellow</p>

                <div className="mt-5 ml-20 flex flex-col">
                    <div className="m-2">
                        <label htmlFor="email">
                            Email address:
                        </label>
                        <div className="flex mt-1">
                            <input id="email" name="email" type="email" required autoComplete="email"
                                   placeholder="joe@email.com"
                                   className="outline-1 outline-offset-2 outline-gray-500/50 text-sm text-gray-700/90 rounded-md focus:outline-2 focus:outline-indigo-500 focus:text-base focus:text-gray-700 w-60"/>
                        </div>
                    </div>

                    <div className="m-2">
                        <label htmlFor="password">
                            Password:
                        </label>
                        <div className="flex mt-1">
                            <input id="password" name="password" type="password" required
                                   className="outline-1 outline-offset-2 outline-gray-500/50 text-sm text-gray-700/90 rounded-md focus:outline-2 focus:outline-indigo-500 focus:text-base focus:text-gray-700 w-60"/>
                        </div>
                    </div>

                    <div className="m-2">
                        <label htmlFor="conf-password">
                            Confirm Password:
                        </label>
                        <div className="flex mt-1">
                            <input id="conf-password" name="conf-password" type="password" required
                                   className="outline-1 outline-offset-2 outline-gray-500/50 text-sm text-gray-700/90 rounded-md focus:outline-2 focus:outline-indigo-500 focus:text-base focus:text-gray-700 w-60"/>
                        </div>
                    </div>
                    <div className="flex m-2">
                        <button type="submit" id="submit" name="submit"
                                className="w-20 h-10 bg-gray-500/10 rounded-md hover:bg-cyan-500/70">Sign up
                        </button>
                    </div>
                </div>
            </div>
        </form>
    )
}