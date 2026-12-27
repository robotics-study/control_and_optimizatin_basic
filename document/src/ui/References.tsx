// 자주 인용하는 교과서와 논문. 페이지마다 필요한 것만 고른다.
const WORKS = {
    boyd: ["S. Boyd, L. Vandenberghe", "Convex Optimization", "Cambridge University Press, 2004", "https://web.stanford.edu/~boyd/cvxbook/"],
    lobo: ["M. S. Lobo, L. Vandenberghe, S. Boyd, H. Lebret", "Applications of second-order cone programming", "1998", "https://doi.org/10.1016/S0024-3795(98)10032-0"],
    cheetah: ["J. Di Carlo et al.", "Dynamic Locomotion in the MIT Cheetah 3 Through Convex Model-Predictive Control", "2018", "https://doi.org/10.1109/IROS.2018.8594448"],
    armijo: ["L. Armijo", "Minimization of functions having Lipschitz continuous first partial derivatives", "1966", "https://doi.org/10.2140/pjm.1966.16.1"],
    nesterov: ["Y. Nesterov, A. Nemirovskii", "Interior-Point Polynomial Algorithms in Convex Programming", "1994", "https://doi.org/10.1137/1.9781611970791"],
    mehrotra: ["S. Mehrotra", "On the Implementation of a Primal-Dual Interior Point Method", "1992", "https://doi.org/10.1137/0802028"],
    osqp: ["B. Stellato et al.", "OSQP: an operator splitting solver for quadratic programs", "2020", "https://doi.org/10.1007/s12532-020-00179-2"],
    khalil: ["H. K. Khalil", "Nonlinear Systems", "3rd ed., Prentice Hall, 2002", ""],
    murray: ["K. J. Åström, R. M. Murray", "Feedback Systems", "2nd ed., Princeton University Press, 2021", "https://fbswiki.org/"],
    lasalle: ["J. P. LaSalle", "Some Extensions of Liapunov's Second Method", "1960", "https://doi.org/10.1109/TCT.1960.1086720"],
    franklin: ["G. F. Franklin, J. D. Powell, A. Emami-Naeini", "Feedback Control of Dynamic Systems", "Pearson", ""],
    nyquist: ["H. Nyquist", "Regeneration Theory", "1932", "https://doi.org/10.1002/j.1538-7305.1932.tb02344.x"],
    linear: ["R. E. Kalman", "Mathematical Description of Linear Dynamical Systems", "1963", "https://doi.org/10.1137/0301010"],
    safonov: ["M. G. Safonov, M. Athans", "Gain and phase margin for multiloop LQG regulators", "1977", "https://doi.org/10.1109/TAC.1977.1101470"],
    doyle: ["J. C. Doyle", "Guaranteed margins for LQG regulators", "1978", "https://doi.org/10.1109/TAC.1978.1101812"],
    ziegler: ["J. G. Ziegler, N. B. Nichols", "Optimum Settings for Automatic Controllers", "1942", "https://doi.org/10.1115/1.4019264"],
    ang: ["K. H. Ang, G. Chong, Y. Li", "PID control system analysis, design, and technology", "2005", "https://doi.org/10.1109/TCST.2005.847331"],
    kalman: ["R. E. Kalman", "Contributions to the theory of optimal control", "Boletín de la Sociedad Matemática Mexicana, 1960", ""],
    mayne: ["D. Q. Mayne et al.", "Constrained model predictive control: Stability and optimality", "2000", "https://doi.org/10.1016/S0005-1098(99)00214-9"],
    explicit: ["A. Bemporad et al.", "The explicit linear quadratic regulator for constrained systems", "2002", "https://doi.org/10.1016/S0005-1098(01)00174-1"],
    ames: ["A. D. Ames, X. Xu, J. W. Grizzle, P. Tabuada", "Control Barrier Function Based Quadratic Programs for Safety Critical Systems", "2017", "https://doi.org/10.1109/TAC.2016.2638961"],
    theory: ["A. D. Ames et al.", "Control Barrier Functions: Theory and Applications", "2019", "https://doi.org/10.23919/ECC.2019.8796030"],
    reis: ["M. F. Reis, A. P. Aguiar, P. Tabuada", "Control Barrier Function-Based Quadratic Programs Introduce Undesirable Asymptotically Stable Equilibria", "2021", "https://doi.org/10.1109/LCSYS.2020.3004797"],
    ddp: ["D. Mayne", "A Second-order Gradient Method for Determining Optimal Trajectories of Non-linear Discrete-time Systems", "1966", "https://doi.org/10.1080/00207176608921369"],
    li: ["W. Li, E. Todorov", "Iterative Linear Quadratic Regulator Design for Nonlinear Biological Movement Systems", "2004", "https://doi.org/10.5220/0001143902220229"],
    tassa: ["Y. Tassa, T. Erez, E. Todorov", "Synthesis and stabilization of complex behaviors through online trajectory optimization", "2012", "https://doi.org/10.1109/IROS.2012.6386025"],
} as const

const References = ({works}: {works: Array<keyof typeof WORKS>}) => (
    <>
        <h2>References</h2>
        <ul>{works.map((key) => {
            const [who, title, where, url] = WORKS[key]
            return <li key={key}>{who}, {url ? <a href={url} target="_blank" rel="noopener noreferrer">{title}</a> : <em>{title}</em>}, {where}.</li>
        })}</ul>
    </>
)

export default References
