import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Навигация */}
      <header className="border-b px-6 py-4 flex justify-between items-center max-w-6xl mx-auto">
        <div className="font-bold text-xl tracking-tight">Invoice Ninja</div>
        <div className="space-x-4">
          <Link href="/login" className="text-sm font-medium hover:underline">Войти</Link>
          <Link href="/sign-up" className="bg-black text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-800">Попробовать</Link>
        </div>
      </header>

      {/* Главный экран */}
      <section className="max-w-4xl mx-auto text-center pt-24 pb-16 px-6">
        <h1 className="text-5xl font-extrabold tracking-tight mb-6 leading-tight">
          Хватит выпрашивать деньги <br className="hidden md:block" /> у своих клиентов.
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Автоматизируйте напоминания об оплате счетов. Добавьте счёт, и система сама отправит вежливые письма должникам в нужный день. Сохраните нервы и отношения.
        </p>
        <Link href="/sign-up" className="inline-block bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-bold hover:bg-blue-700 shadow-lg">
          Начать использовать
        </Link>
        <p className="mt-4 text-sm text-gray-500">Первые 7 дней — бесплатно. Карта не нужна.</p>
      </section>

      {/* Преимущества */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-bold mb-2">100% Автоматизация</h3>
            <p className="text-gray-600">Система сама проверяет сроки оплаты и отправляет письма. Вам не нужно помнить о долгах.</p>
          </div>
          <div>
            <div className="text-4xl mb-4">🤝</div>
            <h3 className="text-xl font-bold mb-2">Вежливость</h3>
            <p className="text-gray-600">Шаблоны писем составлены так, чтобы напоминать об оплате, не портя отношения с клиентом.</p>
          </div>
          <div>
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-xl font-bold mb-2">Все под контролем</h3>
            <p className="text-gray-600">Удобный дашборд со всеми счетами. Нажмите одну кнопку, когда клиент оплатит.</p>
          </div>
        </div>
      </section>

      {/* Тарифы (Продающий блок) */}
      <section className="py-20 px-6 text-center" id="pricing">
        <h2 className="text-3xl font-bold mb-12">Простые и честные тарифы</h2>
        <div className="max-w-md mx-auto border-2 border-blue-600 rounded-2xl p-8 shadow-xl relative">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold">
            Хит продаж
          </div>
          <h3 className="text-2xl font-bold mb-2">Бизнес</h3>
          <p className="text-gray-500 mb-6">Для фрилансеров и небольших агентств</p>
          <div className="text-5xl font-extrabold mb-6">490 ₽<span className="text-xl text-gray-500 font-normal">/мес</span></div>
          <ul className="text-left space-y-4 mb-8">
            <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Неограниченное кол-во счетов</li>
            <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Автоматические напоминания</li>
            <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Отправка писем на почту клиентов</li>
            <li className="flex items-center"><span className="text-green-500 mr-2">✓</span> Личный кабинет</li>
          </ul>
          <Link href="/sign-up" className="block w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">
            Начать бесплатно
          </Link>
        </div>
      </section>

      <footer className="text-center py-8 text-gray-500 text-sm border-t">
        © {new Date().getFullYear()} Invoice Ninja. Все права защищены.
      </footer>
    </div>
  );
}