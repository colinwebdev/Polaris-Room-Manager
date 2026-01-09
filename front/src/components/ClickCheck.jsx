import { useEffect, useState, useContext } from 'react'
import LabelsContext from '../context/context'

export default function ClickCheck({ children }) {
    let { activePage } = useContext(LabelsContext)
    let [clicked, setClicked] = useState(null)

    useEffect(() => {
        document.querySelector('body').addEventListener('click', (e) => {
            setClicked(e.target)
        })
        document.querySelectorAll('.input').forEach((i) => {
            i.addEventListener('focus', handleFocus)
        })
    }, [activePage])

    function hideDropdowns() {
        let cId = clicked?.id
        let drops = document.querySelectorAll('.dropdown')
        let searchDrops = document.querySelectorAll('.fieldDropdown')
        drops.forEach((d) => {
            let sum = d.querySelector('summary')
            if (sum.id !== cId) d.removeAttribute('open')
        })
        searchDrops.forEach((s) => {
            let i = s.querySelector('input')
            let ul = s.querySelector('ul')
            if (i.id !== cId) {
                ul.classList.add('hidden')
            }
        })
    }

    useEffect(() => {
        hideDropdowns()
    }, [clicked])

    function handleFocus(e) {
        let showBox = e.target.dataset?.showbox
        hideDropdowns()
        if (showBox) {
            document.querySelector(`#${showBox}-box`).classList.remove('hidden')
        }
    }

    return <>{children}</>
}
