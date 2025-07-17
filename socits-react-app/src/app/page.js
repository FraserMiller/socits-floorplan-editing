import Link from 'next/link';

function Home() {
  return (
    <div>
      <h1>HOME PAGE</h1>
      <ul>
        <l1> <Link href={"/profile/login"}>Login</Link> </l1>
      </ul>
    </div>
  );
}

export default Home;
