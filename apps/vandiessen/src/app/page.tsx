import { Button, Header } from "@mono/components";
import { Image } from "@mono/next-js";

export default function Home() {
  return (
    <main className="font-sans antialiased">
      <Header
        className="bg-radial-[at_-80%_50%] from-blue-600 via-blue-800 to-indigo-950 to-100% min-h-screen"
        body={
          <div className="grid gap-8 text-center">
            <div className="flex justify-center">
              <Image
                className="brightness-0 invert"
                loading="eager"
                alt=""
                src={"/logo.png"}
                width={200}
                height={200}
              />
            </div>
            <h1 className="font-bold leading-tight">
              Hi, I&apos;m Thijs van Diessen,{" "}
              <span className="block">a creative software engineer</span>
            </h1>
            <p>
              I like to design and develop awesome user experiences and am specialized in creating
              scalable solutions!
            </p>
            <div>
              <Button
                href="https://github.com/thijsvandiessen"
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
              >
                My GitHub
              </Button>
            </div>
          </div>
        }
      />
    </main>
  );
}
