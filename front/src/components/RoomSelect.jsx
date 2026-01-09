import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import { getRooms, getUsersForMap } from '../context/actions'
import Icon from '../assets/icons'
import ShowMap from './ShowMap'

export default function RoomSelect() {
    let { dispatch } = useContext(LabelsContext)
    let [isRmSelect, setIsRmSelect] = useState(false)

    return (
        <>
            <button
                className='btn btn-primary'
                onClick={(e) => {
                    e.preventDefault()
                    document.querySelector('#roomSelect').showModal()
                }}
            >
                Select
            </button>

            <dialog id='roomSelect' className='modal'>
                <div className='modal-box'>
                    <ShowMap floor='3' />
                    <button
                        className='btn btn-sm btn-circle absolute right-2 top-2'
                        onClick={(e) => {
                            e.preventDefault()
                            document.querySelector('#roomSelect').close()
                        }}
                    >
                        X
                    </button>
                </div>
            </dialog>
        </>
    )
}
