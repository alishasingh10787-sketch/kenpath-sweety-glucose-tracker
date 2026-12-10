import BrandMark from './BrandMark'

export default function AuthLayout({
  children,
  footer = 'Sweety · Patient Portal',
}) {
  return (
    <div className="sweety-atmosphere flex min-h-screen flex-col justify-between px-8 py-8">
      <header className="flex items-center justify-center">
        <BrandMark centered />
      </header>
      <main className="mx-auto my-auto w-full max-w-md py-6">{children}</main>
      <footer className="text-center text-sm text-muted">{footer}</footer>
    </div>
  )
}
