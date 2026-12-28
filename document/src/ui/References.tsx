// 자주 인용하는 교과서와 논문. 페이지마다 필요한 것만 고른다.
const WORKS = {
    boyd: ["S. Boyd, L. Vandenberghe", "Convex Optimization", "Cambridge University Press, 2004", "https://web.stanford.edu/~boyd/cvxbook/"],
    rockafellar: ["R. T. Rockafellar", "Convex Analysis", "Princeton University Press, 1970", "https://doi.org/10.1515/9781400873173"],
    lectures: ["Y. Nesterov", "Lectures on Convex Optimization", "2nd ed., Springer, 2018", "https://doi.org/10.1007/978-3-319-91578-4"],
    nocedal: ["J. Nocedal, S. J. Wright", "Numerical Optimization", "2nd ed., Springer, 2006", "https://doi.org/10.1007/978-0-387-40065-5"],
    wegbreit: ["S. P. Boyd, B. Wegbreit", "Fast Computation of Optimal Contact Forces", "2007", "https://web.stanford.edu/~boyd/papers/fast_opt_force.html"],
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
    laub: ["A. J. Laub", "A Schur method for solving algebraic Riccati equations", "1979", "https://doi.org/10.1109/TAC.1979.1102178"],
    bryson: ["MIT OpenCourseWare", "16.30/16.31 Feedback Control Systems, Topic 12", "Fall 2010", "https://ocw.mit.edu/courses/16-30-feedback-control-systems-fall-2010/"],
    mayne: ["D. Q. Mayne et al.", "Constrained model predictive control: Stability and optimality", "2000", "https://doi.org/10.1016/S0005-1098(99)00214-9"],
    explicit: ["A. Bemporad et al.", "The explicit linear quadratic regulator for constrained systems", "2002", "https://doi.org/10.1016/S0005-1098(01)00174-1"],
    rawlings: ["J. B. Rawlings, D. Q. Mayne, M. M. Diehl", "Model Predictive Control: Theory, Computation, and Design", "2nd ed., Nob Hill Publishing, 2017", "https://sites.engineering.ucsb.edu/~jbraw/mpc/"],
    offset: ["G. Pannocchia, J. B. Rawlings", "Disturbance models for offset-free model-predictive control", "2003", "https://doi.org/10.1002/aic.690490213"],
    soft: ["E. C. Kerrigan, J. M. Maciejowski", "Soft Constraints and Exact Penalty Functions in Model Predictive Control", "2000", "https://spiral.imperial.ac.uk/entities/publication/b1d59b69-3901-41f5-bb9f-f619319fa9dc"],
    fast: ["Y. Wang, S. Boyd", "Fast Model Predictive Control Using Online Optimization", "2010", "https://doi.org/10.1109/TCST.2009.2017934"],
    ames: ["A. D. Ames, X. Xu, J. W. Grizzle, P. Tabuada", "Control Barrier Function Based Quadratic Programs for Safety Critical Systems", "2017", "https://doi.org/10.1109/TAC.2016.2638961"],
    theory: ["A. D. Ames et al.", "Control Barrier Functions: Theory and Applications", "2019", "https://doi.org/10.23919/ECC.2019.8796030"],
    reis: ["M. F. Reis, A. P. Aguiar, P. Tabuada", "Control Barrier Function-Based Quadratic Programs Introduce Undesirable Asymptotically Stable Equilibria", "2021", "https://doi.org/10.1109/LCSYS.2020.3004797"],
    blanchini: ["F. Blanchini", "Set invariance in control", "1999", "https://doi.org/10.1016/S0005-1098(99)00113-2"],
    hocbf: ["W. Xiao, C. Belta", "High-Order Control Barrier Functions", "2022", "https://doi.org/10.1109/TAC.2021.3105491"],
    dcbf: ["A. Agrawal, K. Sreenath", "Discrete Control Barrier Functions for Safety-Critical Control of Discrete Systems with Application to Bipedal Robot Navigation", "2017", "https://roboticsproceedings.org/rss13/p73.html"],
    ddp: ["D. Mayne", "A Second-order Gradient Method for Determining Optimal Trajectories of Non-linear Discrete-time Systems", "1966", "https://doi.org/10.1080/00207176608921369"],
    li: ["W. Li, E. Todorov", "Iterative Linear Quadratic Regulator Design for Nonlinear Biological Movement Systems", "2004", "https://doi.org/10.5220/0001143902220229"],
    tassa: ["Y. Tassa, T. Erez, E. Todorov", "Synthesis and stabilization of complex behaviors through online trajectory optimization", "2012", "https://doi.org/10.1109/IROS.2012.6386025"],
    liao: ["L.-Z. Liao, C. A. Shoemaker", "Convergence in unconstrained discrete-time differential dynamic programming", "1991", "https://doi.org/10.1109/9.86943"],
    box: ["Y. Tassa, N. Mansard, E. Todorov", "Control-limited differential dynamic programming", "2014", "https://doi.org/10.1109/ICRA.2014.6907001"],
    gauss: ["M. Giftthaler et al.", "A Family of Iterative Gauss-Newton Shooting Methods for Nonlinear Optimal Control", "2018", "https://doi.org/10.1109/IROS.2018.8593840"],
    altro: ["T. A. Howell, B. E. Jackson, Z. Manchester", "ALTRO: A Fast Solver for Constrained Trajectory Optimization", "2019", "https://doi.org/10.1109/IROS40897.2019.8967788"],
    bartels: ["R. H. Bartels, G. W. Stewart", "Algorithm 432: Solution of the matrix equation AX + XB = C", "1972", "https://doi.org/10.1145/361573.361582"],
    parrilo: ["P. A. Parrilo", "Structured Semidefinite Programs and Semialgebraic Geometry Methods in Robustness and Optimization", "Ph.D. thesis, California Institute of Technology, 2000", "https://thesis.library.caltech.edu/1647/"],
    rundqwist: ["K. J. Åström, L. Rundqwist", "Integrator Windup and How to Avoid It", "1989", "https://doi.org/10.23919/ACC.1989.4790464"],
    evans: ["W. R. Evans", "Control System Synthesis by Root Locus Method", "1950", "https://doi.org/10.1109/T-AIEE.1950.5060121"],
    hurwitz: ["A. Hurwitz", "Ueber die Bedingungen, unter welchen eine Gleichung nur Wurzeln mit negativen reellen Theilen besitzt", "1895", "https://doi.org/10.1007/BF01446812"],
    meinsma: ["G. Meinsma", "Elementary proof of the Routh-Hurwitz test", "1995", "https://doi.org/10.1016/0167-6911(94)00089-E"],
    freudenberg: ["J. S. Freudenberg, D. P. Looze", "Right half plane poles and zeros and design tradeoffs in feedback systems", "1985", "https://doi.org/10.1109/TAC.1985.1104004"],
    stein: ["G. Stein", "Respect the unstable", "2003", "https://doi.org/10.1109/MCS.2003.1213600"],
    ackermann: ["J. Ackermann", "Der Entwurf linearer Regelungssysteme im Zustandsraum", "1972", "https://doi.org/10.1524/auto.1972.20.112.297"],
    luenberger: ["D. G. Luenberger", "An introduction to observers", "1971", "https://doi.org/10.1109/TAC.1971.1099826"],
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
