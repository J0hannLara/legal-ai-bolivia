export function Footer(): JSX.Element {
  return (
    <footer className="border-t border-secondary-200/60 bg-white py-8">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <p className="text-sm text-secondary-500">
          © {new Date().getFullYear()} Legal AI Bolivia. Todos los derechos reservados.
        </p>
        <p className="mt-2 text-xs text-secondary-400">
          Consulta jurídica inteligente para ciudadanos bolivianos.
        </p>
      </div>
    </footer>
  )
}

export default Footer
