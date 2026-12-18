import React from 'react'
import { useTranslation } from '../hooks/useTranslation'
import error from '../assets/images/error.webp'
import Container from '../components/layout/Container'
import { useNavigate } from 'react-router';
const Error = () => {
  const { t } = useTranslation()
  const navigate = useNavigate();
  return (
    <>
    <Container>
        <div className='flex flex-col items-center justify-center my-20 gap-6'>
          <img onClick={() => navigate("/")} src={error} alt={t('error404')} className="cursor-pointer" />
          <button
            type="button"
            onClick={() => navigate("/")}
            className="btn-primary px-6 py-2.5 text-sm font-pop"
          >
            {t('goToHome')}
          </button>
        </div>
    </Container>
    </>
  )
}

export default Error