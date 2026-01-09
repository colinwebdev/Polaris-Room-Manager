import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import AddRoom from '../components/AddRoom'
import ShowMap from '../components/ShowMap'
import Icon from '../assets/icons'

export default function Map() {
    let { dispatch, tempRoom, editRoom, editSub, floor, zoom } =
        useContext(LabelsContext)

    useEffect(() => {
        dispatch({ activePage: 'map' })
    }, [])

    function changeZoom(e) {
        e.preventDefault()
        let dir = e.target.id
        let step = 0.5
        if (dir === 'in') {
            dispatch({ zoom: zoom + step })
        } else {
            dispatch({ zoom: zoom - step })
        }
    }

    function changeFloor(e) {
        e.preventDefault()
        dispatch({ floor: parseInt(e.target.dataset.floor) })
    }

    return (
        <main className='pageWrap map'>
            <div className='mapBody'>
                <ShowMap floor={floor} />
                <div className='side'>
                    <div className='controls'>
                        <div className='row'>
                            <button
                                className={`btn ${
                                    zoom === 1 ? 'disabled' : 'btn-neutral'
                                }`}
                                disabled={zoom === 1}
                                onClick={changeZoom}
                                id='out'
                            >
                                <Icon svg='zoomOut' size='6' />
                            </button>
                            <button
                                className={`btn ${
                                    zoom === 5 ? 'disabled' : 'btn-neutral'
                                }`}
                                disabled={zoom === 3}
                                onClick={changeZoom}
                                id='in'
                            >
                                <Icon svg='zoomIn' size='6' />
                            </button>
                            <div className='spacer'></div>
                            <button
                                className={`btn ${
                                    floor == 1 ? 'disabled' : 'btn-neutral'
                                } `}
                                disabled={floor === 1}
                                onClick={changeFloor}
                                data-floor='1'
                            >
                                1
                            </button>
                            <button
                                className={`btn ${
                                    floor == 2 ? 'disabled' : 'btn-neutral'
                                } `}
                                disabled={floor === 2}
                                onClick={changeFloor}
                                data-floor='2'
                            >
                                2
                            </button>
                            <button
                                className={`btn ${
                                    floor == 3 ? 'disabled' : 'btn-neutral'
                                } `}
                                disabled={floor === 3}
                                onClick={changeFloor}
                                data-floor='3'
                            >
                                3
                            </button>
                        </div>
                    </div>
                    <AddRoom floor={floor} />
                </div>
            </div>
        </main>
    )
}
