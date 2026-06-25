import React from 'react'

function RenderIf({ children, condition }: { children: React.ReactNode; condition: boolean;}) {

  if (condition) {
    return <>{children}</>
  }
  
  return (
    <></>
  )
}

export default RenderIf